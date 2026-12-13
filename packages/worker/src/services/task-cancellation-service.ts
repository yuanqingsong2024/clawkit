/**
 * 任务取消状态查询服务
 *
 * Worker 在执行任务期间周期性调用 isCancelled(taskId)，
 * 一旦 Controller 侧把任务置为 cancelled，就 abort 掉本地执行。
 *
 * 只做**只读查询**：取消指令由 Controller / 用户通过审批接口下发，
 * Worker 只负责感知，不负责改状态。
 */

import { createLogger } from '@clawkit/shared';

import type { WorkerConfig } from '../config';

/** Controller 返回的任务状态快照里可能出现的取消态 */
const CANCELLED_STATUSES = new Set(['cancelled', 'canceled', 'aborted']);

export class TaskCancellationService {
  private readonly logger = createLogger('TaskCancellationService');

  constructor(private readonly config: WorkerConfig) {}

  /**
   * 查询任务是否已被取消
   *
   * @returns true 表示任务已被取消；查询失败时返回 false（不因网络抖动误杀正在跑的任务）
   */
  async isCancelled(taskId: string): Promise<boolean> {
    if (!taskId) {
      return false;
    }

    try {
      const response = await fetch(`${this.config.controllerUrl}/api/tasks/${encodeURIComponent(taskId)}/status`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) {
        // 404 通常意味着 Controller 侧没有这个任务（如已归档），
        // 不当作取消，保持任务继续跑。
        if (response.status !== 404) {
          this.logger.warn(`查询任务 ${taskId} 取消状态失败: HTTP ${response.status}`);
        }
        return false;
      }

      const payload = (await response.json()) as {
        data?: { status?: string };
        status?: string;
      };
      const status = payload.data?.status ?? payload.status;

      if (!status) {
        return false;
      }

      return CANCELLED_STATUSES.has(status.toLowerCase());
    } catch (error) {
      // 查询失败不抛：避免轮询异常打断正常执行。
      this.logger.warn(
        `查询任务 ${taskId} 取消状态异常: ${error instanceof Error ? error.message : String(error)}`
      );
      return false;
    }
  }
}
