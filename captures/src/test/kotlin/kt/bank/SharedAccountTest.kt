package kt.bank

import io.proptastic.Domain
import io.proptastic.Proptastic.forAll
import io.proptastic.Proptastic.lock
import io.proptastic.Proptastic.longs
import io.proptastic.Proptastic.record
import io.proptastic.Proptastic.steps
import io.proptastic.Steps
import java.util.concurrent.locks.ReentrantLock
import kotlin.concurrent.withLock
import org.junit.jupiter.api.Test

/** An account whose every read and write of the balance holds [lock]: it checks, then takes. */
class SharedAccount(private var balance: Long, private val lock: ReentrantLock = ReentrantLock()) {
    fun deposit(amount: Long) = lock.withLock { balance += amount }

    fun withdraw(amount: Long): Boolean {
        if (!covers(amount)) return false
        lock.withLock { balance -= amount }
        return true
    }

    private fun covers(amount: Long): Boolean = lock.withLock { balance >= amount }
}

/** The Threads card in Kotlin: two withdrawals at once, from an account that checks, then takes. */
class SharedAccountTest {
    private fun amounts(): Domain<Long> = longs().atLeast(1).atMost(100)

    /** Steps on an account that [open] makes, guarded by the lock it's given. */
    private fun anAccount(open: (ReentrantLock) -> SharedAccount): Steps<SharedAccount> =
        steps { open(lock("account")) }
            .step("deposit", amounts()) { account, amount -> account.deposit(amount) }
            .step("withdraw", amounts()) { account, amount -> record(account.withdraw(amount)) }

    @Test
    fun withdrawalsAtOnceKeepTheBooks() {
        // snippet: threads
        forAll(anAccount { lock -> SharedAccount(100, lock) })
            .threads(2)
            .check()
        // end snippet
    }
}
