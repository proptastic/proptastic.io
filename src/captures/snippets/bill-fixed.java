/** Each person's share. The first few pay the leftover cents. */
static List<Long> split(long totalInCents, int people) {
  long share = totalInCents / people;
  long leftOver = totalInCents % people;
  return LongStream.range(0, people)
      .mapToObj(person -> person < leftOver ? share + 1 : share)
      .toList();
}
