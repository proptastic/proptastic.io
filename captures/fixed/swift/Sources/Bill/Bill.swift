// The bill once it's fixed: the leftover cents go to the first few people, one each.

// snippet: bill-fixed
/// Each person's share. The first few pay the leftover cents.
public func split(_ totalInCents: Int, between people: Int) -> [Int] {
  let share = totalInCents / people
  let leftOver = totalInCents % people
  return (0..<people).map { person in
    person < leftOver ? share + 1 : share
  }
}
// end snippet
