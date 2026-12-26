<script setup lang="ts">
import {
  Field,
  SelectButton,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "opui-css/vue"

const roles = [
  { label: "Flatwound collector", value: "flatwound-collector" },
  { label: "Low B whisperer", value: "low-b-whisperer" },
  { label: "Slap enthusiast", value: "slap-enthusiast" },
  { label: "Tone advisor", value: "tone-advisor" },
]
</script>

<template>
  <Table density="dense">
    <TableCaption>Bassists Anonymous members</TableCaption>
    <TableHead>
      <TableRow>
        <TableHeaderCell>Name</TableHeaderCell>
        <TableHeaderCell>Specialty</TableHeaderCell>
        <TableHeaderCell>Notes</TableHeaderCell>
      </TableRow>
    </TableHead>
    <TableBody>
      <TableRow>
        <TableCell>Kinga Headstock</TableCell>
        <TableCell>
          <Field
            for="table-controls-3"
            hide-label
            label="Specialty for Kinga Headstock"
          >
            <select id="table-controls-3">
              <SelectButton />
              <option
                v-for="role in roles"
                :key="role.value"
                :value="role.value"
              >
                {{ role.label }}
              </option>
            </select>
          </Field>
        </TableCell>
        <TableCell>
          <Field
            for="table-controls-1"
            hide-label
            label="Notes for Kinga Headstock"
          >
            <input
              id="table-controls-1"
              placeholder="Add a note about their tone"
            />
          </Field>
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell>Adam Groove</TableCell>
        <TableCell>
          <Field
            for="table-controls-4"
            hide-label
            label="Specialty for Adam Groove"
          >
            <select id="table-controls-4">
              <SelectButton />
              <option
                v-for="role in roles"
                :key="role.value"
                :value="role.value"
              >
                {{ role.label }}
              </option>
            </select>
          </Field>
        </TableCell>
        <TableCell>
          <Field
            for="table-controls-2"
            hide-label
            label="Notes for Adam Groove"
          >
            <input
              id="table-controls-2"
              placeholder="Add a note about their tone"
            />
          </Field>
        </TableCell>
      </TableRow>
    </TableBody>
  </Table>
</template>
