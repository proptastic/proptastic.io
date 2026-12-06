/** The numbers, smallest first: by way of a set, which drops a repeated one. */
static List<Integer> sort(List<Integer> numbers) {
  return new ArrayList<>(new TreeSet<>(numbers));
}
