forAll(anAccount { lock -> SharedAccount(100, lock) })
    .threads(2)
    .check()
