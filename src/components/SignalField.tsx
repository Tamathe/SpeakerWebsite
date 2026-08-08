import { useState } from "react";
import { track } from "../analytics";
import type { MediaStory, SignalId, SignalNode } from "../types";

interface SignalFieldProps {
  readonly nodes: readonly SignalNode[];
  readonly stories: readonly MediaStory[];
}

export function SignalField({ nodes, stories }: SignalFieldProps) {
  const firstNode = nodes[0];
  if (!firstNode) throw new Error("Signal Field requires at least one node.");

  const [selectedId, setSelectedId] = useState<SignalId>(firstNode.id);
  const selected = nodes.find((node) => node.id === selectedId) ?? firstNode;
  const story = stories.find((item) => item.id === selected.mediaStoryId);

  function select(node: SignalNode) {
    setSelectedId(node.id);
    track({ name: "field_project_select", projectId: node.projectId });
  }

  return (
    <div className="signal-field" data-accent={selected.accent}>
      <div className="signal-map" role="group" aria-label="Healthcare AI project field">
        <div className="signal-map-axis" aria-hidden="true">
          <span>Clinical systems</span>
          <span>Education systems</span>
        </div>
        <div className="signal-map-links" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="signal-node-list">
          {nodes.map((node, index) => (
            <button
              className="signal-node"
              data-slot={index + 1}
              data-accent={node.accent}
              type="button"
              aria-pressed={node.id === selectedId}
              onClick={() => select(node)}
              key={node.id}
            >
              <span className="signal-node-index">0{index + 1}</span>
              <span>{node.label}</span>
            </button>
          ))}
        </div>
      </div>
      <article className="signal-detail">
        <p className="sr-only" aria-live="polite">
          {selected.label} selected.
        </p>
        <div className="signal-detail-meta">
          <span>{selected.shortLabel}</span>
          <span>{story ? `${story.durationSeconds}s story` : "Project record"}</span>
        </div>
        <h3>{selected.label}</h3>
        <p className="signal-detail-summary">{selected.summary}</p>
        <div className="signal-evidence">
          <span>Evidence line</span>
          <p>{selected.evidence}</p>
        </div>
        <div className="signal-related">
          {story ? (
            <div>
              <span>Related story</span>
              <a href={`/stories/${story.slug}/`}>{story.title}</a>
            </div>
          ) : null}
          <div>
            <span>Related talk</span>
            <strong>{selected.relatedTalk}</strong>
          </div>
        </div>
        <a
          className="text-link"
          href={`/work/${selected.projectId}/`}
          onClick={() =>
            track({ name: "project_open", projectId: selected.projectId, source: "field" })
          }
        >
          Read the project record <span aria-hidden="true">→</span>
        </a>
      </article>
    </div>
  );
}
