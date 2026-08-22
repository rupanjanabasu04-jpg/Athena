from dataclasses import dataclass
from typing import Any

from ortools.sat.python import cp_model

from .model import OptimizationModel, AssignmentKey


@dataclass(frozen=True)
class ObjectiveWeights:
    """Configurable weights for the optimization objectives."""

    faculty_idle_gaps: int = 10
    room_utilization: int = 5
    faculty_workload_balance: int = 8
    schedule_disruption: int = 20
    moved_classes: int = 20


def add_objectives(
    optimization_model: OptimizationModel,
    weights: ObjectiveWeights | None = None,
    previous_assignments: set[AssignmentKey] | None = None,
) -> None:
    """
    Add the weighted optimization objective to the CP-SAT model.

    A lower objective value is better.
    """

    weights = weights or ObjectiveWeights()
    previous_assignments = previous_assignments or set()

    objective_terms: list[Any] = []

    if weights.faculty_idle_gaps > 0:
        objective_terms.extend(
            _faculty_idle_gap_terms(
                optimization_model,
                weights.faculty_idle_gaps,
            )
        )

    if weights.room_utilization > 0:
        objective_terms.extend(
            _room_utilization_terms(
                optimization_model,
                weights.room_utilization,
            )
        )

    if weights.faculty_workload_balance > 0:
        objective_terms.extend(
            _faculty_workload_terms(
                optimization_model,
                weights.faculty_workload_balance,
            )
        )

    if previous_assignments:
        if weights.schedule_disruption > 0:
            objective_terms.extend(
                _disruption_terms(
                    optimization_model,
                    previous_assignments,
                    weights.schedule_disruption,
                )
            )

        if weights.moved_classes > 0:
            objective_terms.extend(
                _disruption_terms(
                    optimization_model,
                    previous_assignments,
                    weights.moved_classes,
                )
            )

    if objective_terms:
        optimization_model.model.Minimize(
            sum(objective_terms)
        )


def _faculty_idle_gap_terms(
    optimization_model: OptimizationModel,
    weight: int,
) -> list[Any]:
    """
    Penalize unused gaps between a faculty member's scheduled slots.

    This is implemented as a linear approximation suitable for CP-SAT.
    """

    terms: list[Any] = []

    faculty_ids = {
        key.faculty_id
        for key in optimization_model.variables
    }

    ordered_slots = sorted(
        optimization_model.time_slots,
        key=lambda slot: slot.get("start_time", ""),
    )

    for faculty_id in faculty_ids:
        for index in range(len(ordered_slots) - 2):
            previous_slot = ordered_slots[index]
            middle_slot = ordered_slots[index + 1]
            next_slot = ordered_slots[index + 2]

            previous_variables = (
                optimization_model.get_variables_for_faculty_time(
                    faculty_id,
                    previous_slot["id"],
                )
            )

            middle_variables = (
                optimization_model.get_variables_for_faculty_time(
                    faculty_id,
                    middle_slot["id"],
                )
            )

            next_variables = (
                optimization_model.get_variables_for_faculty_time(
                    faculty_id,
                    next_slot["id"],
                )
            )

            if not previous_variables or not next_variables:
                continue

            previous_used = optimization_model.model.NewBoolVar(
                f"faculty_{faculty_id}_before_{index}"
            )

            next_used = optimization_model.model.NewBoolVar(
                f"faculty_{faculty_id}_after_{index}"
            )

            middle_used = optimization_model.model.NewBoolVar(
                f"faculty_{faculty_id}_middle_{index}"
            )

            optimization_model.model.AddMaxEquality(
                previous_used,
                previous_variables,
            )

            optimization_model.model.AddMaxEquality(
                middle_used,
                middle_variables,
            )

            optimization_model.model.AddMaxEquality(
                next_used,
                next_variables,
            )

            gap = optimization_model.model.NewBoolVar(
                f"faculty_{faculty_id}_gap_{index}"
            )

            optimization_model.model.Add(
                gap >= previous_used + next_used - middle_used - 1
            )

            optimization_model.model.Add(
                gap <= previous_used
            )

            optimization_model.model.Add(
                gap <= next_used
            )

            optimization_model.model.Add(
                gap <= 1 - middle_used
            )

            terms.append(weight * gap)

    return terms


def _room_utilization_terms(
    optimization_model: OptimizationModel,
    weight: int,
) -> list[Any]:
    """
    Reward room utilization.

    Since CP-SAT minimizes, assigning a negative reward to each
    scheduled room-time assignment encourages utilization.
    """

    return [
        -weight * variable
        for variable in optimization_model.variables.values()
    ]


def _faculty_workload_terms(
    optimization_model: OptimizationModel,
    weight: int,
) -> list[Any]:
    """
    Encourage balanced faculty workload.

    Penalizes deviation from the average number of assignments.
    """

    faculty_ids = {
        key.faculty_id
        for key in optimization_model.variables
    }

    if not faculty_ids:
        return []

    total_assignments = len(optimization_model.courses)

    target = max(
        1,
        total_assignments // len(faculty_ids),
    )

    terms: list[Any] = []

    for faculty_id in faculty_ids:
        faculty_variables = [
            variable
            for key, variable in optimization_model.variables.items()
            if key.faculty_id == faculty_id
        ]

        workload = optimization_model.model.NewIntVar(
            0,
            len(optimization_model.courses),
            f"workload_{faculty_id}",
        )

        optimization_model.model.Add(
            workload == sum(faculty_variables)
        )

        deviation = optimization_model.model.NewIntVar(
            0,
            len(optimization_model.courses),
            f"workload_deviation_{faculty_id}",
        )

        optimization_model.model.AddAbsEquality(
            deviation,
            workload - target,
        )

        terms.append(weight * deviation)

    return terms


def _disruption_terms(
    optimization_model: OptimizationModel,
    previous_assignments: set[AssignmentKey],
    weight: int,
) -> list[Any]:
    """Penalize assignments that differ from the previous schedule."""

    terms: list[Any] = []

    for key, variable in optimization_model.variables.items():
        if key not in previous_assignments:
            terms.append(weight * variable)

    return terms