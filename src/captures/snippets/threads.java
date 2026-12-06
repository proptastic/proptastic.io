forAll(anAccount(lock ->
        new SharedAccount(100, lock)))
    .threads(2)
    .check();
