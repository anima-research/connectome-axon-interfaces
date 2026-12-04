import { describe, expect, test } from 'bun:test';
import {
  hasAgentGeneratedAspect,
  hasContentAspect,
  hasEphemeralAspect,
  hasScopedAspect,
  hasStateAspect,
  hasStreamAspect,
  hasTargetedAspect,
  type ActionDefinitionFacet,
  type ActionFacet,
  type AgentActivationFacet,
  type AgentLifecycleFacet,
  type AmbientFacet,
  type ConfigFacet,
  type EphemeralFacet,
  type EventFacet,
  type Facet,
  type IAxonManifest,
  type InternalStateFacet,
  type ISpaceEvent,
  type IVEILFrame,
  type RenderedContextFacet,
  type ScopeRewriteFacet,
  type SpeechFacet,
  type StateFacet,
  type StateRewriteFacet,
  type StreamRewriteFacet,
  type ThoughtFacet,
  type VEILDelta,
} from '../src/index';

describe('@connectome/axon-interfaces contract & type guards', () => {
  const speech: SpeechFacet = {
    id: 'speech-1',
    type: 'speech',
    content: 'Hello world',
    agentId: 'agent-1',
    agentName: 'Connectome',
    streamId: 'discord:123',
    streamType: 'discord',
  };

  const thought: ThoughtFacet = {
    id: 'thought-1',
    type: 'thought',
    content: 'Thinking...',
    agentId: 'agent-1',
    streamId: 'discord:123',
  };

  const action: ActionFacet = {
    id: 'action-1',
    type: 'action',
    content: 'sendMessage',
    state: { toolName: 'sendMessage', parameters: { text: 'hi' } },
    agentId: 'agent-1',
    streamId: 'discord:123',
  };

  const eventFacet: EventFacet = {
    id: 'event-1',
    type: 'event',
    content: 'Message received',
    state: { source: 'discord', eventType: 'discord-message' },
    streamId: 'discord:123',
  };

  const stateFacet: StateFacet = {
    id: 'state-1',
    type: 'state',
    content: 'Connected',
    state: { connected: true },
    scopes: ['guild:1'],
    entityType: 'component',
    entityId: 'discord-comp',
  };

  const ambient: AmbientFacet = {
    id: 'ambient-1',
    type: 'ambient',
    content: 'Channel topic',
    streamId: 'discord:123',
  };

  const ephemeral: EphemeralFacet = {
    id: 'eph-1',
    type: 'ephemeral',
    content: 'Notice',
    ephemeral: true,
  };

  const configFacet: ConfigFacet = {
    id: 'cfg-1',
    type: 'config',
    configType: 'discord',
    state: { guild: '123' },
  };

  const internalState: InternalStateFacet = {
    id: 'int-1',
    type: 'internal-state',
    componentId: 'comp-1',
    state: { cursor: 42 },
  };

  const stateRewrite: StateRewriteFacet = {
    id: 'sr-1',
    type: 'state-change',
    targetFacetIds: ['state-1'],
    state: { changes: { connected: { old: false, new: true } } },
    ephemeral: true,
  };

  const scopeRewrite: ScopeRewriteFacet = {
    id: 'sc-1',
    type: 'scope-change',
    state: { operation: 'add', scopeId: 'guild:1' },
    ephemeral: true,
  };

  const streamRewrite: StreamRewriteFacet = {
    id: 'st-1',
    type: 'stream-change',
    state: { operation: 'activate', streamId: 'discord:123' },
    ephemeral: true,
  };

  const lifecycle: AgentLifecycleFacet = {
    id: 'al-1',
    type: 'agent-lifecycle',
    state: { operation: 'register', agentId: 'agent-1' },
    ephemeral: true,
  };

  const activation: AgentActivationFacet = {
    id: 'aa-1',
    type: 'agent-activation',
    state: { reason: 'mention', priority: 'high' },
    ephemeral: true,
  };

  const rendered: RenderedContextFacet = {
    id: 'rc-1',
    type: 'rendered-context',
    content: '<context/>',
    state: { activationId: 'aa-1', tokenCount: 128 },
    ephemeral: true,
  };

  const actionDef: ActionDefinitionFacet = {
    id: 'ad-1',
    type: 'action-definition',
    state: {
      actionName: 'ping',
      parameters: [],
      description: 'Ping',
      handler: 'handlePing',
    },
  };

  test('aspect type guards accurately discriminate facets', () => {
    const allFacets: Facet[] = [
      speech,
      thought,
      action,
      eventFacet,
      stateFacet,
      ambient,
      ephemeral,
      configFacet,
      internalState,
      stateRewrite,
      scopeRewrite,
      streamRewrite,
      lifecycle,
      activation,
      rendered,
      actionDef,
    ];
    expect(allFacets.length).toBe(16);

    expect(hasContentAspect(speech)).toBe(true);
    expect(hasContentAspect(configFacet)).toBe(false);

    expect(hasStateAspect(action)).toBe(true);
    expect(hasStateAspect(ambient)).toBe(false);

    expect(hasAgentGeneratedAspect(thought)).toBe(true);
    expect(hasAgentGeneratedAspect(eventFacet)).toBe(false);

    expect(hasEphemeralAspect(ephemeral)).toBe(true);
    expect(hasEphemeralAspect(stateRewrite)).toBe(true);
    expect(hasEphemeralAspect(speech)).toBe(false);

    expect(hasStreamAspect(ambient)).toBe(true);
    expect(hasStreamAspect(stateFacet)).toBe(false);

    expect(hasScopedAspect(stateFacet)).toBe(true);
    expect(hasScopedAspect(speech)).toBe(false);

    expect(hasTargetedAspect(stateRewrite)).toBe(true);
    expect(hasTargetedAspect(scopeRewrite)).toBe(false);
  });

  test('VEIL deltas, frames, space events, and manifests satisfy exported contracts', () => {
    const event: ISpaceEvent<{ text: string }> = {
      topic: 'discord:message',
      source: { elementId: 'el-1', elementPath: ['root', 'discord'] },
      payload: { text: 'hello' },
      timestamp: Date.now(),
    };

    const deltas: VEILDelta[] = [
      { type: 'addFacet', facet: speech },
      { type: 'rewriteFacet', id: speech.id, changes: { content: 'edited' } },
      { type: 'removeFacet', id: speech.id },
    ];

    const frame: IVEILFrame = {
      sequence: 1,
      timestamp: new Date().toISOString(),
      events: [event],
      deltas,
      transition: {
        sequence: 1,
        timestamp: new Date().toISOString(),
        elementOps: [],
        componentOps: [],
        componentChanges: [],
        veilOps: deltas,
      },
    };

    const manifest: IAxonManifest = {
      name: 'example-module',
      version: '1.0.0',
      description: 'Contract test manifest',
      main: '/example-module/module',
      componentClass: 'ExampleComponent',
    };

    expect(frame.deltas).toHaveLength(3);
    expect(frame.events[0].topic).toBe('discord:message');
    expect(manifest.componentClass).toBe('ExampleComponent');
  });
});
