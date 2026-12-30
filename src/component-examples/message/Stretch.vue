<script setup lang="ts">
import { Avatar, Message, MessageList } from "opui-css/vue"
</script>

<template>
  <MessageList aria-label="Messages with Ellen">
    <Message author="Ellen" datetime="2026-10-08T14:31" stretch time="14:31">
      <template #start>
        <Avatar>EN</Avatar>
      </template>
      <p>New bass line, fresh off the couch:</p>
      <audio
        aria-label="Bass line, 2 seconds"
        controls
        preload="none"
        src="https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3"
      />
    </Message>
    <Message
      author="You"
      datetime="2026-10-08T14:40"
      outgoing
      stretch
      time="14:40"
    >
      <img
        src="https://picsum.photos/id/1018/800/450"
        alt="A green valley between steep mountains"
        decoding="async"
        loading="lazy"
      />
      <p>The view from our tour bus. Totally unreal!</p>
    </Message>
  </MessageList>
</template>
