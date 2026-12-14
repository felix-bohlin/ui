# References

Guides: `getting-started.md` (setup, with a section per framework), `theming.md` (colors, scopes, density, spacing, corners, fonts, elevation, motion and contrast) and `customizing.md` (the `theme.custom` layer, the rules of `npx opui-css check` for a theme and component properties).

Each component reference covers HTML, Astro, Nunjucks, React, Solid, Svelte and Vue: the parts, props, classes, slots and notes they share, the accessibility notes and keyboard support, the component properties and theme tokens, then a section per framework with its import line, slots, hydration and an example.

| Component | File | Description |
| --- | --- | --- |
| Accordion | `accordion.md` | A summary that opens to show more content, on its own or in a group. |
| Anchor | `anchor.md` | Floating content placed next to an element with CSS anchor positioning. |
| Avatar | `avatar.md` | An image, initials or icon that stands for a person or an entity. |
| Badge | `badge.md` | A small count or status dot on the corner of another element. |
| Breadcrumb | `breadcrumb.md` | Shows where the page sits in a hierarchy, with a link to each level above it. |
| Button | `button.md` | A button for actions, like saving a form, with variants, colors, sizes and icons. |
| Callout | `callout.md` | A message in the flow of the page, without interrupting the task. |
| Card | `card.md` | A surface for related content and actions. |
| Carousel | `carousel.md` | A scrolling list with snap points, buttons and markers. |
| Checkbox | `checkbox.md` | A box people check for choices submitted with a form, alone or in a group. |
| Chip | `chip.md` | A compact label or control for filters, tags and choices. |
| Combobox | `combobox.md` | A text input in a Field with a list of suggestions that narrows as you type, for a value like a name from a long list. |
| Control group | `control-group.md` | Buttons and fields joined into one control, like a split button or a search field with its button. |
| Copy | `copy.md` | A button that copies text or a field's value to the clipboard. |
| Description list | `description-list.md` | A list of terms and their values, like order details or totals. |
| Dialog | `dialog.md` | A window over the page for a question or a short task, modal or not. |
| Divider | `divider.md` | A line between content, plain or with a label at the start, middle or end. |
| Drawer | `drawer.md` | A panel that slides in from an edge of the screen, for navigation, filters or side content. |
| Field | `field.md` | The label, hints and box around a form control you write: an input, a select or a textarea. |
| File upload | `file-upload.md` | A drop zone around a file input that lists the files your app is uploading, with a preview, progress, a message and a remove button for each. |
| Form | `form.md` | Classes that space and group form fields, with fieldsets and field groups. |
| Layout | `layout.md` | Classes for the space between components, in columns, rows and grids. |
| List | `list.md` | Rows of similar items, like contacts, files or settings, with icons, controls and links. |
| Menu | `menu.md` | A popover list of actions or links. |
| Message | `message.md` | Chat bubbles that group by sender, with attachments, reactions and a typing indicator. |
| Meter | `meter.md` | A bar on the native meter element, for a value in a known range, like disk usage or a poll option's share. |
| Number field | `number-field.md` | A number input in a Field with step buttons that step the value down and up, for amounts like a quantity. |
| One-time code | `one-time-code.md` | A one-time password (OTP) field: one input drawn as a box per character, with paste and SMS autofill. |
| Popover | `popover.md` | A panel that opens on a click and sits next to the button that opened it. |
| Progress | `progress.md` | A progress bar on the native progress element, for a task that reports how far along it is, or one that doesn't. |
| Radio | `radio.md` | Radio buttons for picking one option from a few, with sizes, cards and an invalid state. |
| Range | `range.md` | A slider for picking a number by moving a thumb along a track. |
| Rating | `rating.md` | A star rating: a meter that shows a score, or radios that collect one. |
| Select | `select.md` | A dropdown for picking one value from a list in a form. |
| Spinner | `spinner.md` | A spinner on any element with aria-busy="true", for content that is loading. |
| Stat | `stat.md` | A number with its label and its change, like revenue on a dashboard. |
| Stepper | `stepper.md` | A list of steps that shows where someone is in a flow, like a checkout. |
| Switch | `switch.md` | An on and off switch for a setting that applies right away. |
| Table | `table.md` | A table for data people scan and compare, with sticky headers, sorting and expandable rows. |
| Tabs | `tabs.md` | Tabs that switch between panels of related content, built on radio inputs. |
| Text field | `text-field.md` | A single-line text input in a Field: input types, numbers as text, a password toggle and suggestions. |
| Textarea | `textarea.md` | A multi-line text input in a Field that grows with its text, with a character count. |
| Timeline | `timeline.md` | A list of dated events with markers and a connecting line. |
| Toast | `toast.md` | Short messages that confirm an action and dismiss themselves. |
| Toggle | `toggle.md` | Buttons that switch options on and off, alone or in a group, like bold in a toolbar. |
| Tooltip | `tooltip.md` | A short label or hint for a control, shown on hover and focus. |
| Typography | `typography.md` | Text styles: classes on single elements, or .ui-rich-text around content. |

Components documented on another component's page:

| Component | File |
| --- | --- |
| AccordionActions | `accordion.md` |
| AccordionContent | `accordion.md` |
| AccordionSummary | `accordion.md` |
| AnchorContent | `anchor.md` |
| AvatarGroup | `avatar.md` |
| BreadcrumbItem | `breadcrumb.md` |
| CalloutActions | `callout.md` |
| CalloutContent | `callout.md` |
| CalloutIcon | `callout.md` |
| CardActions | `card.md` |
| CardContent | `card.md` |
| CardHeader | `card.md` |
| CharacterCount | `field.md` |
| CheckboxInput | `checkbox.md` |
| DescriptionListDescription | `description-list.md` |
| DescriptionListItem | `description-list.md` |
| DescriptionListTerm | `description-list.md` |
| DialogContent | `dialog.md` |
| DialogFooter | `dialog.md` |
| DialogHeader | `dialog.md` |
| DialogTitle | `dialog.md` |
| DrawerContent | `drawer.md` |
| DrawerFooter | `drawer.md` |
| DrawerHeader | `drawer.md` |
| DrawerTitle | `drawer.md` |
| FieldDescription | `form.md` |
| FieldGroup | `form.md` |
| FieldLegend | `form.md` |
| Fieldset | `form.md` |
| ListItem | `list.md` |
| MessageList | `message.md` |
| PasswordToggle | `text-field.md` |
| RadioInput | `radio.md` |
| Reactions | `message.md` |
| SelectAll | `checkbox.md` |
| SelectButton | `select.md` |
| SortableTable | `table.md` |
| StepButton | `number-field.md` |
| StepperItem | `stepper.md` |
| SwitchInput | `switch.md` |
| TableBody | `table.md` |
| TableCaption | `table.md` |
| TableCell | `table.md` |
| TableColumn | `table.md` |
| TableColumnGroup | `table.md` |
| TableFoot | `table.md` |
| TableHead | `table.md` |
| TableHeaderCell | `table.md` |
| TableRow | `table.md` |
| TabsItem | `tabs.md` |
| TabsLabel | `tabs.md` |
| TabsPanel | `tabs.md` |
| TimelineItem | `timeline.md` |
| Toaster | `toast.md` |
| ToggleButton | `toggle.md` |
| ToggleGroup | `toggle.md` |
| TooltipContent | `tooltip.md` |
