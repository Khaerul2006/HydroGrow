const { withProjectBuildGradle } = require("expo/config-plugins");

// Hindari error 429 dari Maven Central saat build di EAS
const gradle = `
allprojects {
  repositories {
    withType(MavenArtifactRepository).configureEach { repo ->
      if (repo.url.toString().startsWith("https://repo.maven.apache.org")) {
        // pustaka Expo sudah tersedia di node_modules
        repo.content {
          excludeGroupByRegex "expo\\\\..*"
          excludeGroupByRegex "host\\\\.exp\\\\..*"
        }
        repo.url = uri("https://maven-central.storage-download.googleapis.com/maven2/")
      }
    }
  }
}
`;

module.exports = (config) =>
  withProjectBuildGradle(config, (cfg) => {
    cfg.modResults.contents += gradle;
    return cfg;
  });