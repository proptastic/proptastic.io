/** Every fourth year is a leap year, but a century isn't. */
fun isLeap(year: Int): Boolean =
    year % 4 == 0 && year % 100 != 0
