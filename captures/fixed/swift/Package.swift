// swift-tools-version: 6.2
// The bill once it's fixed, against the release the site offers.
import PackageDescription

let package = Package(
  name: "bill",
  platforms: [.macOS(.v15)],
  dependencies: [
    .package(url: "https://github.com/proptastic/proptastic-swift.git", exact: "1.2.1")
  ],
  targets: [
    .target(name: "Bill"),
    .testTarget(
      name: "BillTests",
      dependencies: ["Bill", .product(name: "Proptastic", package: "proptastic-swift")]
    ),
  ]
)
