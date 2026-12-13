import type { WorkerRegisterRequest, WorkerRecord } from '@clawkit/shared';

import type { WorkerConfig } from '../config';

export class WorkerRegistrationService {
  /**
   * @param config Worker 配置
   * @param detectSupportedExecutors 探测本机可用执行器的回调。
   *   注册时把结果上报给 Controller，避免把任务派给没有对应 CLI 的节点。
   *   未提供时按「不限制」上报（空数组）。
   */
  constructor(
    private config: WorkerConfig,
    private readonly detectSupportedExecutors?: () => Promise<string[]>
  ) {}

  async register(): Promise<WorkerRecord> {
    let supportedExecutors: string[] = [];
    try {
      supportedExecutors = (await this.detectSupportedExecutors?.()) ?? [];
    } catch {
      // 探测失败不影响注册：按不限制处理。
      supportedExecutors = [];
    }

    const request: WorkerRegisterRequest = {
      workerId: this.config.workerId,
      name: this.config.name,
      nodeName: this.config.nodeName,
      connectMode: this.config.connectMode,
      tags: this.config.tags,
      labels: this.config.labels,
      capabilities: this.config.capabilities,
      maxConcurrency: this.config.maxConcurrentTasks,
      supportedProjects: this.config.supportedProjects,
      supportedExecutors,
    };

    const response = await fetch(`${this.config.controllerUrl}/api/workers/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Worker 注册失败：${response.status} ${error}`);
    }

    const result = (await response.json()) as { data: WorkerRecord };
    return result.data;
  }
}
