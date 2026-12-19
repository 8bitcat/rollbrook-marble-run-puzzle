// swift-tools-version: 5.9
// Rollbrook s3 (repris att dela): egen liten Capacitor-plugin som delar en fil (GIF:en) med Apples delningsruta.
// Inga beroenden utöver Capacitor. ios-linux/forbered.sh kopierar mappen till ~/xt/<APPNAMN>/plugins/dela och lägger
// DelaPlugin i capacitor.config.json (packageClassList).
import PackageDescription

let package = Package(
    name: "RollbrookDela",
    platforms: [.iOS(.v15)],
    products: [
        .library(name: "RollbrookDela", targets: ["DelaPlugin"])
    ],
    dependencies: [
        .package(url: "https://github.com/ionic-team/capacitor-swift-pm.git", from: "8.0.0")
    ],
    targets: [
        .target(
            name: "DelaPlugin",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-swift-pm"),
                .product(name: "Cordova", package: "capacitor-swift-pm")
            ],
            path: "ios/Sources/DelaPlugin")
    ]
)
