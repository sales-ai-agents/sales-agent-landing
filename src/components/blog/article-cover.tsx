import { trackProps } from "@/components/landing/click-tracking";
import type { CoversCopy } from "@/components/landing/copy/client-types";
import { StrokeIcon } from "@/components/landing/icons";
import { PostCoverArt } from "@/components/landing/post-cover";
import type { BlogPost, CallBlock, PostBlock } from "@/content/blog/types";

const isCallBlock = (block: PostBlock): block is CallBlock => block.type === "call";

interface ArticleCoverProps {
  post: BlogPost;
  copy: CoversCopy;
  callLabel: string;
}

export function ArticleCover({ post, copy, callLabel }: ArticleCoverProps) {
  const call = post.blocks.find(isCallBlock);

  return (
    <div className="wrap art-cover">
      <div className="art-cover-art">
        <PostCoverArt cover={post.cover} copy={copy} />
        {call && (
          <a
            className="btn btn-blue"
            href={`tel:${call.phone}`}
            aria-label={`${callLabel} ${call.display}`}
            {...trackProps("article_call_click", { location: "article_cover" })}
          >
            <StrokeIcon name="phone" />
            {callLabel}
          </a>
        )}
      </div>
    </div>
  );
}
