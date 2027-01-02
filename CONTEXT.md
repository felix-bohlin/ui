# Component compiler

The compiler reads each Astro component of the library and writes the same component for the other frameworks. These are the words for what it works with.

## Language

**Component meaning**:
Everything the compiler knows about one component before it writes any file.
_Avoid_: component object, parsed component

**Fallthrough**:
The way a component passes on the attributes its caller sets that aren't its props. A Vue port takes exactly one of six.
_Avoid_: attribute strategy, attribute outcome

**Group item**:
A component whose checked state belongs to the group around it, such as a tab in Tabs. A component that only reads something from the group, such as its id, isn't one.
_Avoid_: grouped component, group child

**Port**:
A component as a React, Solid, Svelte or Vue file. A Nunjucks macro isn't a port.
_Avoid_: framework version, output

**Refusal**:
The compiler's answer to a construct it can't convert faithfully: a code, a reason and a place in the source, instead of a guess.
_Avoid_: compile error, failure

**Target**:
Any of the five things a component is written as: its four ports and its Nunjucks macro.
_Avoid_: port, when Nunjucks is included
