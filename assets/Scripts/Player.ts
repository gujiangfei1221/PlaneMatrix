import { _decorator, Component, EventTouch, Input, UITransform, Vec3, input, Prefab, instantiate, Node, warn } from 'cc';
const { ccclass, property } = _decorator;

enum ShootType {
    OneShoot,
    TwoShoot
}

@ccclass('Player')
export class Player extends Component {
    private _isTouching = false;
    private _offsetFromFinger: Vec3 = new Vec3();
    private _tempPos: Vec3 = new Vec3();
    private _parentTransform: UITransform | null = null;
    private _selfTransform: UITransform | null = null;

    @property({ tooltip: '玩家可移动区域与父节点边缘的内缩距离' })
    boundaryPadding = 0;

    @property
    shootRate: number = 0.5;

    @property
    shootTimer: number = 0;

    @property(Prefab)
    bullet1Prefab: Prefab = null;

    @property(Prefab)
    bullet2Prefab: Prefab = null;

    @property(Node)
    bulletParent: Node = null;

    @property(Node)
    bullet1Position: Node = null;

    @property(Node)
    bullet2Position: Node = null;

    @property(Node)
    bullet2_2Position: Node = null;

    shootType: ShootType = ShootType.OneShoot;

    onLoad() {
        this._selfTransform = this.node.getComponent(UITransform);
        this._cacheParentTransform();
        this.shootType = ShootType.OneShoot;
    }

    onEnable() {
        this._cacheParentTransform();
        input.on(Input.EventType.TOUCH_START, this._onTouchStart, this);
        input.on(Input.EventType.TOUCH_MOVE, this._onTouchMove, this);
        input.on(Input.EventType.TOUCH_END, this._onTouchEnd, this);
        input.on(Input.EventType.TOUCH_CANCEL, this._onTouchEnd, this);
    }

    onDisable() {
        input.off(Input.EventType.TOUCH_START, this._onTouchStart, this);
        input.off(Input.EventType.TOUCH_MOVE, this._onTouchMove, this);
        input.off(Input.EventType.TOUCH_END, this._onTouchEnd, this);
        input.off(Input.EventType.TOUCH_CANCEL, this._onTouchEnd, this);
    }

    private _onTouchStart(event: EventTouch) {
        const touchPos = this._convertTouchToParentSpace(event);
        if (!touchPos) {
            return;
        }

        this._offsetFromFinger.set(this.node.position);
        this._offsetFromFinger.subtract(touchPos);
        this._isTouching = true;
    }

    private _onTouchMove(event: EventTouch) {
        if (!this._isTouching) {
            return;
        }

        const touchPos = this._convertTouchToParentSpace(event);
        if (!touchPos) {
            return;
        }

        Vec3.add(this._tempPos, touchPos, this._offsetFromFinger);
        this._clampToBounds(this._tempPos);
        this.node.setPosition(this._tempPos);
    }

    private _onTouchEnd() {
        this._isTouching = false;
    }

    private _convertTouchToParentSpace(event: EventTouch): Vec3 | null {
        if (!this._parentTransform) {
            this._cacheParentTransform();
        }

        const uiTransform = this._parentTransform;
        if (!uiTransform) {
            return null;
        }

        const uiPos = event.getUILocation();
        this._tempPos.set(uiPos.x, uiPos.y, 0);
        uiTransform.convertToNodeSpaceAR(this._tempPos, this._tempPos);
        this._tempPos.z = this.node.position.z;
        return this._tempPos;
    }

    private _clampToBounds(position: Vec3) {
        const parent = this._parentTransform;
        if (!parent) {
            return;
        }

        const halfParentWidth = parent.width * 0.5;
        const halfParentHeight = parent.height * 0.5;
        const halfSelfWidth = this._selfTransform ? this._selfTransform.width * 0.5 : 0;
        const halfSelfHeight = this._selfTransform ? this._selfTransform.height * 0.5 : 0;

        const minX = -halfParentWidth + halfSelfWidth + this.boundaryPadding;
        const maxX = halfParentWidth - halfSelfWidth - this.boundaryPadding;
        const minY = -halfParentHeight + halfSelfHeight + this.boundaryPadding;
        const maxY = halfParentHeight - halfSelfHeight - this.boundaryPadding;

        if (minX <= maxX) {
            position.x = Math.min(Math.max(position.x, minX), maxX);
        } else {
            position.x = (minX + maxX) * 0.5;
        }

        if (minY <= maxY) {
            position.y = Math.min(Math.max(position.y, minY), maxY);
        } else {
            position.y = (minY + maxY) * 0.5;
        }
    }

    private _cacheParentTransform() {
        this._parentTransform = this.node.parent?.getComponent(UITransform) ?? null;
    }

    update(dt: number) {
        this.shootTimer += dt;
        if (this.shootTimer < this.shootRate) {
            return;
        }

        this.shootTimer = 0;
        if (!this.bullet1Prefab || !this.bullet1Position || !this.bullet2Prefab || !this.bulletParent || !this.bullet2Position || !this.bullet2_2Position) {
            warn('Player: bullet prefab/parent/position 未设置，无法发射子弹');
            return;
        }

        switch (this.shootType) {
            case ShootType.OneShoot:
                // 第一种子弹发射逻辑
                const bullet1 = instantiate(this.bullet1Prefab);
                this.bulletParent.addChild(bullet1);
                bullet1.setWorldPosition(this.bullet1Position.worldPosition);
                break;

            case ShootType.TwoShoot:
                // 第二种子弹发射逻辑
                const bullet2 = instantiate(this.bullet2Prefab);
                const bullet2_2 = instantiate(this.bullet2Prefab);
                this.bulletParent.addChild(bullet2);
                this.bulletParent.addChild(bullet2_2);
                bullet2.setWorldPosition(this.bullet2Position.worldPosition);
                bullet2_2.setWorldPosition(this.bullet2_2Position.worldPosition);
                break;
        }
    }
}


