/**
 * 流水线包导出
 */

// 类型（Node 语义：types/pipeline.types）
//
// ⚠ PipelineStatus / PipelineTrigger / PipelineExecutionContext 在
//   types/pipeline.types 与 models/pipeline.model 中各有一套同名定义
//   （前者是 enum / Node 语义，后者是 string union / Stage 语义）。
//   对外统一导出 **models 那一套**（Controller 依赖它），
//   types 这套用别名导出，避免 export * 时的命名冲突。
export {
  NodeType,
  NodeStatus,
  NodeExecutionResult,
  PipelineDefinition,
  PipelineNodeConfig,
  PipelineParameter,
  PipelineExecutionOptions,
  PipelineExecutionState,
  PipelineEvent,
  PipelineEventType,
  PipelineStatistics,
  DAGVisualData,
  DAGVisualNode,
  DAGVisualEdge,
  PipelineValidationResult,
  DAGGraphSnapshot,
  DAGNode,
  PipelineNodeStatus,
  NodeExecutionResponse,
  NodePipelineExecution,
} from './types/pipeline.types';

// 类型（Stage 语义：models）—— 对外主口径
export {
  Pipeline,
  PipelineMeta,
  PipelineConfig,
  PipelineStage,
  StageStatus,
  StageExecutionConfig,
  StageOutput,
  StageError,
  NotificationConfig,
  PipelineVariable,
  PipelineStatus,
  PipelineTrigger,
  PipelineTriggerType,
  PipelineExecution,
  PipelineExecutionContext,
  createPipeline,
  createStage,
  getPipelineDuration,
  getPipelineStatusSummary,
  getStageDuration,
  getStageStatusSummary,
  isStageRunnable,
  validatePipeline,
} from './models';

// 服务
export { PipelineEngine } from './services/pipeline-engine';
export {
  PipelineService,
  IPipelineService,
  IPipelineRepository,
  PipelineServiceOptions,
  DefaultStageExecutor,
} from './services/pipeline.service';
export { DAGScheduler, DAGGraph } from './services/dag-scheduler';
export { NodeExecutor, registerExecutor, getExecutor } from './services/node-executor';
export { RetryManager, RetryStrategy } from './services/retry-manager';
export { PipelineValidator } from './services/pipeline-validator';
export { PipelineSerializer } from './services/pipeline-serializer';

// 编辑器
export { PipelineEditorApi } from './editor/pipeline-editor-api';
export { PipelineEditor } from './editor/PipelineEditor';
export type { PipelineEditorProps } from './editor/PipelineEditor';
