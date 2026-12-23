package capture;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import io.proptastic.core.Guides;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.PrintStream;
import java.lang.reflect.InvocationTargetException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Stream;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

/**
 * Writes every output the site shows, each from a real run of its property with the seed its card
 * names, into {@code src/captures/outputs}, and every snippet the site shows, the region marked
 * {@code // snippet: name} in these sources, into {@code src/captures/snippets}. A failure is its
 * message as the test prints it; a pass is what the property prints as it passes. Outputs are in
 * colour, as a terminal shows them (PROPTASTIC_COLOR=always), and the page draws the colour.
 *
 * <p>The Kotlin examples are the same ones in package {@code kt}, and what they give goes into
 * {@code src/captures/kotlin}, under the same names.
 */
@Tag("capture")
class CaptureTest {
  /** One output: its file, the property, the seed, and how it runs. */
  private record Output(String name, String property, String seed, Mode mode, int tries) {
    Output(String name, String property, String seed, Mode mode) {
      this(name, property, seed, mode, 0);
    }
  }

  private enum Mode {
    /** It passes, as its card says, and prints nothing: no output, only the check. */
    HOLDS,
    /** It fails, and the output is its failure. */
    FAILS,
    /** It passes, and the output is what it prints. */
    PASSES,
    /** It fails with PROPTASTIC_AGENT=1, as a coding agent reads it, in no colour. */
    AGENT
  }

  private static final List<Output> OUTPUTS =
      List.of(
          new Output("bill", "bill.BillTest#splittingABillKeepsEveryCent", "0x3a9b3a170143cbac", Mode.FAILS),
          new Output("bill-example", "bill.BillTest#aBillOf1000SplitsBetweenFour", "0x5eed", Mode.HOLDS),
          new Output("bill-fixed", "bill.fixed.BillTest#splittingABillKeepsEveryCent", "0x5eed", Mode.HOLDS),
          new Output("sort", "sorting.SortTest#sortKeepsSize", "0x5eed", Mode.FAILS),
          new Output("sort-agent", "sorting.SortTest#sortKeepsSize", "0x5eed", Mode.AGENT),
          new Output("leap-every-case", "leapyear.LeapYearTest#everyCase", "0x5eed", Mode.FAILS),
          new Output("leap-ten", "leapyear.LeapYearTest#calendarFollowsTheModel", "0x5eed", Mode.PASSES, 10),
          new Output("leap-hundred", "leapyear.LeapYearTest#calendarFollowsTheModel", "0x5eed", Mode.PASSES, 100),
          new Output("threads", "bank.SharedAccountTest#withdrawalsAtOnceKeepTheBooks", "0x90", Mode.FAILS));

  /** The agent format's fence token, random each run: shown as 0badc0de, as the docs show it. */
  private static final Pattern TOKEN = Pattern.compile("proptastic-data [0-9a-f]{8}>>");

  private static final Pattern SNIPPET =
      Pattern.compile("(?m)^[ \\t]*// snippet: (?<name>[a-z0-9-]+)\\n(?<body>.*?)^[ \\t]*// end snippet\\n", Pattern.DOTALL);

  @Test
  void capture() throws Exception {
    var dir = Path.of(System.getProperty("captures.dir"));
    write(dir.resolve("outputs"), outputs(""));
    write(dir.resolve("snippets"), snippets("java", ".java"));
    write(dir.resolve("kotlin/outputs"), outputs("kt."));
    write(dir.resolve("kotlin/snippets"), snippets("kotlin", ".kt"));
    Files.writeString(dir.resolve("version.txt"), System.getProperty("captures.version") + "\n");
  }

  /** What each property prints, by its file: the one in the package that {@code prefix} starts. */
  private static Map<String, String> outputs(String prefix) throws Exception {
    var outputs = new TreeMap<String, String>();
    for (var output : OUTPUTS) {
      var printed = run(output, prefix);
      if (output.mode() == Mode.HOLDS) {
        assertTrue(printed.isBlank(), prefix + output.property() + " printed: " + printed);
      } else {
        outputs.put(output.name() + ".ansi", printed);
      }
    }
    return outputs;
  }

  private static String run(Output output, String prefix) throws ReflectiveOperationException, IOException {
    Guides.newRun();
    // A run's first: no counterexample saved by the one before, so each starts as a reader's does.
    System.setProperty("proptastic.dir", Files.createTempDirectory("proptastic").toString());
    System.setProperty("proptastic.seed", output.seed());
    if (output.tries() > 0) {
      System.setProperty("proptastic.tries", Integer.toString(output.tries()));
    }
    if (output.mode() == Mode.AGENT) {
      System.clearProperty("proptastic.color");
      System.setProperty("proptastic.agent", "1");
    } else {
      System.setProperty("proptastic.color", "always");
      System.clearProperty("proptastic.agent");
    }
    var parts = output.property().split("#", 2);
    var type = Class.forName(prefix + parts[0]);
    var method = type.getDeclaredMethod(parts[1]);
    var constructor = type.getDeclaredConstructor();
    constructor.setAccessible(true);
    method.setAccessible(true);
    var printed = new ByteArrayOutputStream();
    var out = System.out;
    System.setOut(new PrintStream(printed, true, StandardCharsets.UTF_8));
    Throwable failure = null;
    try {
      method.invoke(constructor.newInstance());
    } catch (InvocationTargetException thrown) {
      failure = thrown.getCause();
    } finally {
      System.setOut(out);
      System.clearProperty("proptastic.seed");
      System.clearProperty("proptastic.tries");
      System.clearProperty("proptastic.dir");
      System.clearProperty("proptastic.color");
      System.clearProperty("proptastic.agent");
    }
    if (output.mode() == Mode.PASSES || output.mode() == Mode.HOLDS) {
      assertTrue(failure == null, output.property() + " should pass: " + failure);
      return printed.toString(StandardCharsets.UTF_8).stripTrailing() + "\n";
    }
    assertFalse(failure == null, output.property() + " should fail");
    var message = failure.getMessage();
    assertTrue(message != null, output.property() + " failed with no message");
    return TOKEN.matcher(message).replaceAll(Matcher.quoteReplacement("proptastic-data 0badc0de>>"))
        + "\n";
  }

  /** Every marked region in these sources, by name, each unindented as far as it can be. */
  private static Map<String, String> snippets(String language, String extension) throws IOException {
    var found = new TreeMap<String, String>();
    List<Path> sources;
    try (Stream<Path> walk = Files.walk(Path.of("src/test", language))) {
      sources = new ArrayList<>(walk.filter(path -> path.toString().endsWith(extension)).toList());
    }
    for (var source : sources) {
      var matcher = SNIPPET.matcher(Files.readString(source));
      while (matcher.find()) {
        var body = matcher.group("body").stripTrailing();
        found.put(matcher.group("name") + extension, body.stripIndent() + "\n");
      }
    }
    return found;
  }

  /** Writes {@code files} into {@code dir}, deleting any file there they don't name. */
  private static void write(Path dir, Map<String, String> files) throws IOException {
    Files.createDirectories(dir);
    try (Stream<Path> old = Files.list(dir)) {
      for (var file : old.toList()) {
        if (!files.containsKey(file.getFileName().toString())) {
          Files.delete(file);
        }
      }
    }
    for (var file : files.entrySet()) {
      Files.writeString(dir.resolve(file.getKey()), file.getValue());
    }
  }
}
