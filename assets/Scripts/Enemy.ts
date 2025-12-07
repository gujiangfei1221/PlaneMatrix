import { _decorator, Animation, Collider2D, Component, Contact2DType, RigidBody2D, Vec2 } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Enemy')
export class Enemy extends Component {
    @property
    speed: number = 300;

    @property
    despawnY: number = -460;

    @property(Animation)
    anim: Animation = null;

    @property
    hp: number = 1;

    private _isDead = false;
    private _collider: Collider2D | null = null;
    private _rigidBody: RigidBody2D | null = null;

    start() {
        this._collider = this.getComponent(Collider2D);
        this._rigidBody = this.getComponent(RigidBody2D);

        // 使用刚体速度驱动敌机向下移动
        if (this._rigidBody) {
            this._rigidBody.linearVelocity = new Vec2(0, -this.speed);
        }

        const collider = this._collider;
        if (collider) {
            collider.on(Contact2DType.BEGIN_CONTACT, this.onBeginContact, this);
        }
    }

    update(deltaTime: number) {
        // 只检测边界回收，移动由物理引擎处理
        if (this.node.position.y < this.despawnY) {
            this.recycle();
        }
    }

    onBeginContact() {
        if (this._isDead) {
            return;
        }

        this.hp -= 1;
        if (this.hp <= 0) {
            this._handleDeath();
        }
    }

    private _handleDeath() {
        this._isDead = true;

        // 停止移动
        if (this._rigidBody) {
            this._rigidBody.linearVelocity = new Vec2(0, 0);
        }

        const collider = this._collider;
        if (collider) {
            collider.enabled = false;
        }

        if (this.anim) {
            this.anim.play();
            this.anim.once(Animation.EventType.FINISHED, this.recycle, this);
        } else {
            this.recycle();
        }
    }

    private recycle() {
        this.node.destroy();
    }
}

