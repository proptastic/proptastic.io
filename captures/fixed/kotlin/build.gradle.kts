// The bill once it's fixed, as a project of its own: its sources are captures/'s, which
// scripts/capture-fixed.sh copies in, with proptastic's version.
plugins {
    kotlin("jvm") version "2.2.21"
}

repositories { mavenCentral() }

dependencies {
    testImplementation("io.proptastic:proptastic:${providers.gradleProperty("proptastic").get()}")
    testImplementation(platform("org.junit:junit-bom:5.12.2"))
    testImplementation("org.junit.jupiter:junit-jupiter")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

tasks.withType<JavaCompile>().configureEach { options.release = 17 }
kotlin { compilerOptions { jvmTarget = org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17 } }

tasks.test { useJUnitPlatform() }
