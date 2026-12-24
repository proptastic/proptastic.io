//! The bill once it's fixed: the leftover cents go to the first few people, one each.

// snippet: bill-fixed
/// Each person's share. The first few pay the leftover cents.
pub fn split(total_in_cents: u64, people: u32) -> Vec<u64> {
    let people = u64::from(people);
    let share = total_in_cents / people;
    let left_over = total_in_cents % people;
    (0..people)
        .map(|person| if person < left_over { share + 1 } else { share })
        .collect()
}
// end snippet
