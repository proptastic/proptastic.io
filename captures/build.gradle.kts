// The site's examples, as code, run against the proptastic release the site offers. Each card's
// output is what one of these properties prints: `just capture` runs them and writes what they
// printed into ../src/captures, which the pages read. See README.md.
plugins {
    java
    kotlin("jvm") version "2.2.21"
}

/** The release the site offers, and so the one its outputs come from. */
val proptastic = "1.2.0"

repositories {
    // A folder holding a proptastic not yet on Maven Central, from proptastic's
    // `scripts/install.sh <folder>`: just capture --repository=<folder>.
    providers.gradleProperty("proptastic.repository").orNull?.let { maven(url = file(it)) }
    mavenCentral()
}

dependencies {
    testImplementation("io.proptastic:proptastic:$proptastic")
    testImplementation(platform("org.junit:junit-bom:5.12.2"))
    testImplementation("org.junit.jupiter:junit-jupiter")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

// Compiled for JDK 17, the oldest proptastic runs on, by whichever JDK runs Gradle.
tasks.withType<JavaCompile>().configureEach { options.release = 17 }
kotlin { compilerOptions { jvmTarget = org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17 } }

tasks.test {
    // Only the capture runs: it calls each property itself, with the seed its card shows. The
    // properties fail on purpose, as their cards show them failing.
    useJUnitPlatform { includeTags("capture") }
    systemProperty("captures.dir", layout.projectDirectory.dir("../src/captures").asFile.path)
    systemProperty("captures.version", proptastic)
    // Failures stack at 80 columns, as a narrow terminal shows them and as proptastic's docs
    // capture them, so they fit the cards.
    environment("COLUMNS", "80")
    // Every run writes the captures again, though nothing in the code changed.
    outputs.upToDateWhen { false }
}
