//! The property once the bill is fixed, its pin kept: it passes.

use bill::split;
use proptastic::for_all;

#[test]
#[proptastic::property]
fn splitting_a_bill_keeps_every_cent() {
    let bills = 0..=100_000_u64;
    let people = 1..=12_u32;
    for_all((bills, people))
        .example((1_u64, 2_u32))
        .check(|(total_in_cents, people)| {
            let shares = split(total_in_cents, people);
            let paid: u64 = shares.iter().sum();
            assert_eq!(paid, total_in_cents);
        });
}
