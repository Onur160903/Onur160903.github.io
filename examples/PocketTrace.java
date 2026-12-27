import java.nio.file.Files;
import java.nio.file.Path;
import pocketchat.ConversationState;
import static pocketchat.ConversationState.Delivery.*;

/**
 * Offline replay of the interrupted-send scenario, with invented messages.
 * Run from the portfolio root with JDK 17+ and a fresh sibling checkout.
 *
 * git clone https://github.com/Onur160903/pocket-chat-core.git ../pocket-chat-core
 * git -C ../pocket-chat-core checkout --detach ad61985bab65724081c9d13f13ed47fab93db37d
 * javac -encoding UTF-8 -d ../pocket-chat-core/build ../pocket-chat-core/src/pocketchat/ConversationState.java
 * java -cp ../pocket-chat-core/build examples/PocketTrace.java --check
 * Use --write instead of --check to regenerate pocket.json.
 */
public final class PocketTrace {
    private static final String COMMIT = "ad61985bab65724081c9d13f13ed47fab93db37d";
    private static final String FIRST = "Teste die Strecke.";
    private static final String NEXT = "Pr\u00fcfe auch die Kurve.";

    private static String snapshot(ConversationState chat, ConversationState.Delivery expected,
                                   String draft, boolean blocked, boolean accepted) {
        if (chat.delivery() != expected || !draft.equals(chat.draft())) {
            throw new IllegalStateException("Unexpected chat state at " + expected);
        }
        // Only the two fixed, single-line test phrases above can reach this formatter.
        return """
                {"delivery":"%s","draft":"%s","blocked":%b,"accepted":%b}"""
                .formatted(chat.delivery(), chat.draft(), blocked, accepted);
    }

    public static void main(String[] args) throws Exception {
        var chat = new ConversationState.Store().get("demo", "track");
        chat.edit(FIRST);
        var sent = chat.begin();
        if (sent == null || !FIRST.equals(sent.text)) throw new IllegalStateException("Send failed");
        String sending = snapshot(chat, SENDING, FIRST, false, false);

        chat.edit(NEXT);
        chat.uncertain(sent);
        boolean blocked = chat.begin() == null;
        if (!blocked) throw new IllegalStateException("Second send went through");
        String waiting = snapshot(chat, UNCERTAIN, NEXT, blocked, false);

        boolean accepted = chat.accepted(sent);
        if (!accepted) throw new IllegalStateException("Late receipt rejected");
        String ready = snapshot(chat, READY, NEXT, false, accepted);

        String json = """
                {
                  "commit": "%s",
                  "sent": "%s",
                  "steps": [
                    %s,
                    %s,
                    %s
                  ]
                }
                """.formatted(COMMIT, sent.text, sending, waiting, ready);
        Path target = Path.of("pocket.json");
        if (args.length == 1 && args[0].equals("--write")) {
            Files.writeString(target, json);
        } else if (args.length == 1 && args[0].equals("--check")) {
            if (!Files.readString(target).replace("\r\n", "\n").equals(json)) {
                throw new IllegalStateException("pocket.json differs from the Java replay");
            }
            System.out.println("OK: 3 steps, second send blocked, new draft preserved");
        } else {
            throw new IllegalArgumentException("Expected --check or --write");
        }
    }
}
