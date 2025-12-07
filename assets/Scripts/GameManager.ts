import { _decorator, Component, instantiate, math, Node, PhysicsSystem2D, Prefab } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('GameManager')
export class GameManager extends Component {

    @property
    enemy0SpawnRate:number = 1;

    @property
    enemy1SpawnRate:number = 1;

    @property
    enemy2SpawnRate:number = 1;

    @property(Prefab)
    enemy0Prefab:Prefab = null;

    @property(Prefab)
    enemy1Prefab:Prefab = null;

    @property(Prefab)
    enemy2Prefab:Prefab = null;

    onLoad() {
        // 强制初始化 2D 物理系统，避免启动时碰撞检测延迟
        PhysicsSystem2D.instance.enable = true;
    }

    start() {
        this.schedule(this.enemy0Spawn,this.enemy0SpawnRate);
        this.schedule(this.enemy1Spawn,this.enemy1SpawnRate);
        this.schedule(this.enemy2Spawn,this.enemy2SpawnRate);
    }

    update(deltaTime: number) {

    }

    protected onDestroy(): void {
        this.unschedule(this.enemy0Spawn);
    }

    enemy0Spawn(){
        const enemy0 = instantiate(this.enemy0Prefab);
        this.node.addChild(enemy0);
        const randomX = math.randomRange(-215,215);
        enemy0.setPosition(randomX,450,0);
    }

    enemy1Spawn(){
        const enemy1 = instantiate(this.enemy1Prefab);
        this.node.addChild(enemy1);
        const randomX = math.randomRange(-215,215);
        enemy1.setPosition(randomX,450,0);
    }

    enemy2Spawn(){
        const enemy2 = instantiate(this.enemy2Prefab);
        this.node.addChild(enemy2);
        const randomX = math.randomRange(-215,215);
        enemy2.setPosition(randomX,450,0);
    }
}


