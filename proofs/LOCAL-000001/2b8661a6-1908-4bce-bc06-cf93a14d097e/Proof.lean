-- Prime LOCAL-000001 · adopted Lean proof
-- Lean 4.19.0 · 2b8661a6-1908-4bce-bc06-cf93a14d097e
import Lean
theorem PrimeEvidence.result_575a6590_0375_412c_856b_8981387647da : (∀ n : Nat, n + 0 = n) := (fun n => Nat.add_zero n)
theorem PrimeCandidate : (∀ n : Nat, 0 + n = n) := ((fun (h : ∀ n : Nat, n + 0 = n) n => Eq.trans (Nat.add_comm 0 n) (h n)) PrimeEvidence.result_575a6590_0375_412c_856b_8981387647da)
#print axioms PrimeCandidate
run_cmd do
  let info ← Lean.getConstInfo `PrimeEvidence.result_575a6590_0375_412c_856b_8981387647da
  let some value := info.value? | throwError "missing proof term"
  let value ← Lean.Elab.Command.liftCoreM (Lean.Core.betaReduce value)
  let refs := value.getUsedConstants.filter (fun n => n.toString.startsWith "PrimeEvidence.")
  let expected : Array Lean.Name := #[]
  if refs.size != expected.size || !(expected.all refs.contains) then
    throwError "proof references do not match required evidence"
run_cmd do
  let info ← Lean.getConstInfo `PrimeCandidate
  let some value := info.value? | throwError "missing proof term"
  let value ← Lean.Elab.Command.liftCoreM (Lean.Core.betaReduce value)
  let refs := value.getUsedConstants.filter (fun n => n.toString.startsWith "PrimeEvidence.")
  let expected : Array Lean.Name := #[`PrimeEvidence.result_575a6590_0375_412c_856b_8981387647da]
  if refs.size != expected.size || !(expected.all refs.contains) then
    throwError "proof references do not match required evidence"
  for ref in refs do
    Lean.logInfo m!"Verified reference: {ref}"
