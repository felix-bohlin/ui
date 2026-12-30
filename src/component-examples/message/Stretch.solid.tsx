/** @jsxImportSource @solidjs/web */
import { Avatar, Message, MessageList } from "opui-css/solid"

export default function Stretch() {
  return (
    <MessageList aria-label="Messages with Ellen">
      <Message
        author="Ellen"
        datetime="2026-10-08T14:31"
        start={<Avatar>EN</Avatar>}
        stretch
        time="14:31"
      >
        <p>New bass line, fresh off the couch:</p>
        <audio
          aria-label="Bass line, 2 seconds"
          controls
          preload="none"
          src="https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3"
        ></audio>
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
  )
}
