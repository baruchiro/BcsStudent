import { Tweet } from 'react-tweet'

interface Props {
  id: string
}

export default function TweetEmbed({ id }: Props) {
  return (
    <div className="not-prose my-4 flex justify-center" dir="ltr">
      <Tweet id={id} />
    </div>
  )
}
