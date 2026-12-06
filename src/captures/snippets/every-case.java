var model = LeapYearModel.byRule();
forAll(yearsAndCenturies())
    .tries(1_000)
    .follows(model, Calendar::isLeap);
