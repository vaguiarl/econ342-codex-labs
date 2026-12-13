import LeanDidPilot
open LeanDidPilot
set_option maxRecDepth 100000
set_option maxHeartbeats 0

def cohort_0 : Cohort := { id := (String.ofList [Char.ofNat 78, Char.ofNat 83]), adoption := (some 2018), observed := [2010, 2011, 2012, 2013, 2014, 2015, 2018, 2019] }
def cohort_1 : Cohort := { id := (String.ofList [Char.ofNat 78, Char.ofNat 66]), adoption := none, observed := [2010, 2011, 2012, 2013, 2014, 2015, 2018, 2019] }
def cohort_2 : Cohort := { id := (String.ofList [Char.ofNat 66, Char.ofNat 67]), adoption := none, observed := [2010, 2011, 2012, 2013, 2014, 2015, 2018, 2019] }
def candidatePool : List Cohort := [cohort_0, cohort_1, cohort_2]
theorem target_0_validity : decide (TargetValid cohort_0 2013 2018 2) = true := by decide
theorem target_0_comparators : discover cohort_0 candidatePool 2013 2018 2 = [cohort_1, cohort_2] := by decide
#print axioms target_0_validity
#print axioms target_0_comparators
theorem target_1_validity : decide (TargetValid cohort_0 2013 2019 2) = true := by decide
theorem target_1_comparators : discover cohort_0 candidatePool 2013 2019 2 = [cohort_1, cohort_2] := by decide
#print axioms target_1_validity
#print axioms target_1_comparators
theorem target_2_validity : decide (TargetValid cohort_0 2014 2018 2) = true := by decide
theorem target_2_comparators : discover cohort_0 candidatePool 2014 2018 2 = [cohort_1, cohort_2] := by decide
#print axioms target_2_validity
#print axioms target_2_comparators
theorem target_3_validity : decide (TargetValid cohort_0 2014 2019 2) = true := by decide
theorem target_3_comparators : discover cohort_0 candidatePool 2014 2019 2 = [cohort_1, cohort_2] := by decide
#print axioms target_3_validity
#print axioms target_3_comparators
theorem target_4_validity : decide (TargetValid cohort_0 2015 2018 2) = true := by decide
theorem target_4_comparators : discover cohort_0 candidatePool 2015 2018 2 = [cohort_1, cohort_2] := by decide
#print axioms target_4_validity
#print axioms target_4_comparators
theorem target_5_validity : decide (TargetValid cohort_0 2015 2019 2) = true := by decide
theorem target_5_comparators : discover cohort_0 candidatePool 2015 2019 2 = [cohort_1, cohort_2] := by decide
#print axioms target_5_validity
#print axioms target_5_comparators
