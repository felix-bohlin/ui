<script>
  let value = $state(40)
  let progress = $state()
  let report = $state("")
</script>

<progress bind:this={progress} max="100" {value}></progress>
<button
  onclick={async () => {
    value = undefined
    await Promise.resolve()
    report = `value attribute: ${JSON.stringify(progress.getAttribute("value"))}, :indeterminate: ${progress.matches(":indeterminate")} (expected null and true)`
  }}>Unset the value</button
>
<p>{report}</p>
