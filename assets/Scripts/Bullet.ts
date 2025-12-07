import { _decorator, Component, RigidBody2D, Vec2 } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Bullet')
export class Bullet extends Component {
    @property
    speed: number = 300;

    @property
    despawnY: number = 440;

    private _rigidBody: RigidBody2D | null = null;

    start() {
        this._rigidBody = this.getComponent(RigidBody2D);
        if (this._rigidBody) {
            // 使用刚体速度驱动子弹向上移动
            this._rigidBody.linearVelocity = new Vec2(0, this.speed);
        }
    }

    update(deltaTime: number) {
        // 只检测边界回收，移动由物理引擎处理
        if (this.node.position.y > this.despawnY) {
            this.node.destroy();
        }
    }
}


