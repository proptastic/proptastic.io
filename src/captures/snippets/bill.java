/** Each person's share of the bill, in cents. */
static List<Long> split(long totalInCents, int people) {
  return Collections.nCopies(people, totalInCents / people);
}
