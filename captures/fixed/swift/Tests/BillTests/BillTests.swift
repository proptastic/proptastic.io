// The property once the bill is fixed, its pin kept: it passes.
import Bill
import Proptastic
import Testing

@Suite struct SplitTests {
  @Test func splittingABillKeepsEveryCent() async {
    let bills = integers().atLeast(0).atMost(100_000).named("totalInCents")
    let people = integers().atLeast(1).atMost(12).named("people")
    await forAll(bills, people)
      .example(1, 2)
      .check { totalInCents, people in
        let paid = split(totalInCents, between: people).reduce(0, +)
        #expect(paid == totalInCents)
      }
  }
}
