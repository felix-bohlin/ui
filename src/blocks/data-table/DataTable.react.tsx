import {
  Avatar,
  Button,
  Checkbox,
  Chip,
  ControlGroup,
  Field,
  FieldGroup,
  Menu,
  SelectAll,
  SelectButton,
  SortableTable,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "opui-css/react"

export default function DataTable() {
  return (
    <>
      <div
        className="data-table ui-layout-container ui-layout-column ui-gap-large"
        style={{ "--_max-inline-size": "80rem" }}
      >
        <div className="ui-layout-row ui-spread">
          <hgroup className="ui-hgroup">
            <p>Admin corner</p>
            <h1 className="ui-h3">Members</h1>
            <p>128 bassists, 94 of them on a paid plan. Woohoo!</p>
          </hgroup>
          <div className="ui-layout-row ui-gap-small">
            <Button type="button" variant="outlined">
              <svg
                data-icon="download"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
              >
                <path
                  fill="currentColor"
                  d="M5 20h14v-2H5zM19 9h-4V3H9v6H5l7 7z"
                ></path>
              </svg>
              <span className="ui-text">Export</span>
            </Button>
            <Button type="button" variant="filled">
              <svg
                data-icon="add"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
              >
                <path
                  fill="currentColor"
                  d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z"
                ></path>
              </svg>
              <span className="ui-text">Add member</span>
            </Button>
          </div>
        </div>
        <search>
          <FieldGroup orientation="horizontal">
            <Field
              hideLabel
              htmlFor="data-table-q"
              label="Search members"
              start={
                <svg
                  data-icon="search"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                >
                  <path
                    fill="currentColor"
                    d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14"
                  ></path>
                </svg>
              }
            >
              <input
                id="data-table-q"
                name="q"
                placeholder="Search by name or email"
                type="search"
              />
            </Field>
            <Field hideLabel htmlFor="data-table-status" label="Status">
              <select id="data-table-status" name="status">
                <SelectButton />
                <option value="">All statuses</option>
                <option value="active">Active</option>
                <option value="on-break">On a break</option>
                <option value="past-due">Past due</option>
                <option value="trial">Trial</option>
              </select>
            </Field>
            <Field hideLabel htmlFor="data-table-plan" label="Plan">
              <select id="data-table-plan" name="plan">
                <SelectButton />
                <option value="">All plans</option>
                <option value="platinum">Platinum</option>
                <option value="silver">Silver</option>
                <option value="gold">Gold</option>
              </select>
            </Field>
          </FieldGroup>
        </search>
        <div className="ui-layout-row ui-gap-small ui-spread data-table-bulk">
          <p>2 members selected</p>
          <div className="ui-layout-row ui-gap-x-small">
            <Button size="small" type="button">
              Send a poke
            </Button>
            <Button size="small" type="button">
              Export
            </Button>
            <Button color="critical" size="small" type="button">
              Delete
            </Button>
          </div>
        </div>
        <SelectAll>
          <SortableTable reorder>
            <Table flush overflow="scroll" tabIndex={0}>
              <TableCaption className="ui-sr-only">Members</TableCaption>
              <TableHead>
                <TableRow>
                  <TableHeaderCell scope="col">
                    <Checkbox
                      data-select-all=""
                      hideLabel
                      label="Select all members"
                      name="data-table-all"
                    />
                  </TableHeaderCell>
                  <TableHeaderCell aria-sort="ascending" scope="col" sortable>
                    Member
                  </TableHeaderCell>
                  <TableHeaderCell scope="col" sortable>
                    Plan
                  </TableHeaderCell>
                  <TableHeaderCell scope="col" sortable>
                    Status
                  </TableHeaderCell>
                  <TableHeaderCell numeric scope="col" sortable>
                    Points
                  </TableHeaderCell>
                  <TableHeaderCell scope="col" sortable>
                    Joined
                  </TableHeaderCell>
                  <TableHeaderCell className="data-table-actions" scope="col">
                    <span className="ui-sr-only">Actions</span>
                  </TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell>
                    <Checkbox
                      hideLabel
                      label="Select Adam Groove"
                      name="data-table-row"
                      value="adam"
                    />
                  </TableCell>
                  <TableCell data-sort-value="Adam Groove">
                    <div className="ui-layout-media ui-gap-small">
                      <Avatar aria-hidden="true">AG</Avatar>
                      <div>
                        <p className="data-table-person">Adam Groove</p>
                        <p className="ui-caption">adam@groove.example</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>Silver</TableCell>
                  <TableCell>
                    <Chip
                      as="span"
                      dot
                      label="Past due"
                      severity="warning"
                      size="small"
                    />
                  </TableCell>
                  <TableCell data-sort-value="490" numeric>
                    490
                  </TableCell>
                  <TableCell data-sort-value="2026-05-19">
                    19 May 2026
                  </TableCell>
                  <TableCell className="data-table-actions">
                    <Button
                      aria-label="Actions for Adam Groove"
                      command="toggle-popover"
                      commandfor="data-table-menu-adam"
                      round
                      size="small"
                      type="button"
                    >
                      <svg
                        data-icon="more-vertical"
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                      >
                        <path
                          fill="currentColor"
                          d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2m0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2m0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2"
                        ></path>
                      </svg>
                    </Button>
                    <Menu
                      align="end"
                      id="data-table-menu-adam"
                      items={[
                        { href: "#data-table-adam", label: "View profile" },
                        { label: "Change plan" },
                        { borderTop: true, color: "critical", label: "Delete" },
                      ]}
                    />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <Checkbox
                      hideLabel
                      label="Select Josh Rootnote"
                      name="data-table-row"
                      value="josh"
                    />
                  </TableCell>
                  <TableCell data-sort-value="Josh Rootnote">
                    <div className="ui-layout-media ui-gap-small">
                      <Avatar aria-hidden="true">JR</Avatar>
                      <div>
                        <p className="data-table-person">Josh Rootnote</p>
                        <p className="ui-caption">josh@bassmail.example</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>Platinum</TableCell>
                  <TableCell>
                    <Chip
                      as="span"
                      dot
                      label="Active"
                      severity="success"
                      size="small"
                    />
                  </TableCell>
                  <TableCell data-sort-value="9120" numeric>
                    9 120
                  </TableCell>
                  <TableCell data-sort-value="2026-01-12">
                    12 Jan 2026
                  </TableCell>
                  <TableCell className="data-table-actions">
                    <Button
                      aria-label="Actions for Josh Rootnote"
                      command="toggle-popover"
                      commandfor="data-table-menu-josh"
                      round
                      size="small"
                      type="button"
                    >
                      <svg
                        data-icon="more-vertical"
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                      >
                        <path
                          fill="currentColor"
                          d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2m0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2m0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2"
                        ></path>
                      </svg>
                    </Button>
                    <Menu
                      align="end"
                      id="data-table-menu-josh"
                      items={[
                        { href: "#data-table-josh", label: "View profile" },
                        { label: "Change plan" },
                        { borderTop: true, color: "critical", label: "Delete" },
                      ]}
                    />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <Checkbox
                      defaultChecked
                      hideLabel
                      label="Select Kinga Headstock"
                      name="data-table-row"
                      value="kinga"
                    />
                  </TableCell>
                  <TableCell data-sort-value="Kinga Headstock">
                    <div className="ui-layout-media ui-gap-small">
                      <Avatar aria-hidden="true">KH</Avatar>
                      <div>
                        <p className="data-table-person">Kinga Headstock</p>
                        <p className="ui-caption">kinga@headstock.example</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>Gold</TableCell>
                  <TableCell>
                    <Chip
                      as="span"
                      dot
                      label="Active"
                      severity="success"
                      size="small"
                    />
                  </TableCell>
                  <TableCell data-sort-value="4800" numeric>
                    4 800
                  </TableCell>
                  <TableCell data-sort-value="2026-03-03">3 Mar 2026</TableCell>
                  <TableCell className="data-table-actions">
                    <Button
                      aria-label="Actions for Kinga Headstock"
                      command="toggle-popover"
                      commandfor="data-table-menu-kinga"
                      round
                      size="small"
                      type="button"
                    >
                      <svg
                        data-icon="more-vertical"
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                      >
                        <path
                          fill="currentColor"
                          d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2m0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2m0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2"
                        ></path>
                      </svg>
                    </Button>
                    <Menu
                      align="end"
                      id="data-table-menu-kinga"
                      items={[
                        { href: "#data-table-kinga", label: "View profile" },
                        { label: "Change plan" },
                        { borderTop: true, color: "critical", label: "Delete" },
                      ]}
                    />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <Checkbox
                      hideLabel
                      label="Select Mohini Hertz"
                      name="data-table-row"
                      value="mohini"
                    />
                  </TableCell>
                  <TableCell data-sort-value="Mohini Hertz">
                    <div className="ui-layout-media ui-gap-small">
                      <Avatar aria-hidden="true">MH</Avatar>
                      <div>
                        <p className="data-table-person">Mohini Hertz</p>
                        <p className="ui-caption">mohini@hertz.example</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>Gold</TableCell>
                  <TableCell>
                    <Chip
                      as="span"
                      dot
                      label="On a break"
                      severity="neutral"
                      size="small"
                    />
                  </TableCell>
                  <TableCell data-sort-value="1840" numeric>
                    1 840
                  </TableCell>
                  <TableCell data-sort-value="2025-11-22">
                    22 Nov 2025
                  </TableCell>
                  <TableCell className="data-table-actions">
                    <Button
                      aria-label="Actions for Mohini Hertz"
                      command="toggle-popover"
                      commandfor="data-table-menu-mohini"
                      round
                      size="small"
                      type="button"
                    >
                      <svg
                        data-icon="more-vertical"
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                      >
                        <path
                          fill="currentColor"
                          d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2m0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2m0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2"
                        ></path>
                      </svg>
                    </Button>
                    <Menu
                      align="end"
                      id="data-table-menu-mohini"
                      items={[
                        { href: "#data-table-mohini", label: "View profile" },
                        { label: "Change plan" },
                        { borderTop: true, color: "critical", label: "Delete" },
                      ]}
                    />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <Checkbox
                      defaultChecked
                      hideLabel
                      label="Select Scott Humbucker"
                      name="data-table-row"
                      value="scott"
                    />
                  </TableCell>
                  <TableCell data-sort-value="Scott Humbucker">
                    <div className="ui-layout-media ui-gap-small">
                      <Avatar aria-hidden="true">SH</Avatar>
                      <div>
                        <p className="data-table-person">Scott Humbucker</p>
                        <p className="ui-caption">scott@humbucker.example</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>Gold</TableCell>
                  <TableCell>
                    <Chip
                      as="span"
                      dot
                      label="Trial"
                      severity="info"
                      size="small"
                    />
                  </TableCell>
                  <TableCell data-sort-value="120" numeric>
                    120
                  </TableCell>
                  <TableCell data-sort-value="2026-09-28">
                    28 Sep 2026
                  </TableCell>
                  <TableCell className="data-table-actions">
                    <Button
                      aria-label="Actions for Scott Humbucker"
                      command="toggle-popover"
                      commandfor="data-table-menu-scott"
                      round
                      size="small"
                      type="button"
                    >
                      <svg
                        data-icon="more-vertical"
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                      >
                        <path
                          fill="currentColor"
                          d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2m0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2m0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2"
                        ></path>
                      </svg>
                    </Button>
                    <Menu
                      align="end"
                      id="data-table-menu-scott"
                      items={[
                        { href: "#data-table-scott", label: "View profile" },
                        { label: "Change plan" },
                        { borderTop: true, color: "critical", label: "Delete" },
                      ]}
                    />
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </SortableTable>
        </SelectAll>
        <div className="ui-layout-row ui-spread">
          <p>Showing 1–5 of 128 members</p>
          <nav aria-label="Pagination">
            <ControlGroup size="small" variant="outlined">
              <Button
                aria-label="Previous page"
                disabled
                href="#data-table-page-1"
              >
                <svg
                  data-icon="chevron-left"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                >
                  <path
                    fill="currentColor"
                    d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z"
                  ></path>
                </svg>
              </Button>
              <Button aria-current="page" href="#data-table-page-1">
                1
              </Button>
              <Button href="#data-table-page-2">2</Button>
              <Button href="#data-table-page-3">3</Button>
              <Button href="#data-table-page-22">22</Button>
              <Button aria-label="Next page" href="#data-table-page-2">
                <svg
                  data-icon="chevron-right"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                >
                  <path
                    fill="currentColor"
                    d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"
                  ></path>
                </svg>
              </Button>
            </ControlGroup>
          </nav>
        </div>
      </div>
      <style>{`
        .data-table {
          .data-table-bulk {
            border: var(--ui-border-width) solid var(--ui-border-color);
            border-radius: var(--ui-radius);
            padding: var(--ui-space-2) var(--ui-space-4);

            p {
              font-weight: var(--ui-font-weight-label);
            }
          }

          &:not(:has(tbody :checked)) .data-table-bulk {
            display: none;
          }

          tbody tr:has(:checked) > * {
            background-color: oklch(from var(--ui-primary) l c h / 8%);
          }

          .data-table-person {
            font-weight: var(--ui-font-weight-emphasis);
          }

          .data-table-actions {
            text-align: end;
          }
        }
      `}</style>
    </>
  )
}
