// The property once the bill is fixed, its pin kept: it passes.
import Bill
import Proptastic
import Testing

@Suite struct BillTests {
  @Test func splittingABillKeepsEveryCent() async {
    let bills = 0...100_000
    let people = 1...12
    await forAll(bills, people)
      .example(1, 2)
      .check { totalInCents, people in
        let paid = split(totalInCents, between: people).reduce(0, +)
        #expect(paid == totalInCents)
      }
  }
}
