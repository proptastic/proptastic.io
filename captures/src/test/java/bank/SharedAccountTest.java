package bank;

import static io.proptastic.Proptastic.forAll;
import static io.proptastic.Proptastic.lock;
import static io.proptastic.Proptastic.longs;
import static io.proptastic.Proptastic.record;
import static io.proptastic.Proptastic.steps;

import io.proptastic.Domain;
import io.proptastic.Steps;
import java.util.concurrent.locks.ReentrantLock;
import java.util.function.Function;
import org.junit.jupiter.api.Test;

/** The Threads card: two withdrawals at once, from an account that checks, then takes. */
class SharedAccountTest {
  /** Steps on an account that {@code open} makes, guarded by {@code lock}. */
  static Steps<Account> anAccount(Function<ReentrantLock, Account> open) {
    return steps(() -> open.apply(lock("account")))
        .step("deposit", amounts(), Account::deposit)
        .step("withdraw", amounts(), SharedAccountTest::withdraw);
  }

  /** A withdrawal, recording whether the account paid it. */
  static void withdraw(Account account, long amount) {
    record(account.withdraw(amount));
  }

  static Domain<Long> amounts() {
    return longs().atLeast(1).atMost(100);
  }

  @Test
  void withdrawalsAtOnceKeepTheBooks() {
    // snippet: threads
    forAll(anAccount(lock ->
            new SharedAccount(100, lock)))
        .threads(2)
        .check();
    // end snippet
  }
}
