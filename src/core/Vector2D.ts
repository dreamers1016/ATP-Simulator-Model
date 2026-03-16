export class Vector2D {
  constructor(public x: number, public y: number) {}

  add(other: Vector2D): Vector2D {
    return new Vector2D(this.x + other.x, this.y + other.y);
  }

  sub(other: Vector2D): Vector2D {
    return new Vector2D(this.x - other.x, this.y - other.y);
  }

  scale(s: number): Vector2D {
    return new Vector2D(this.x * s, this.y * s);
  }

  length(): number {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }

  normalize(): Vector2D {
    const len = this.length();
    if (len === 0) return new Vector2D(0, 0);
    return this.scale(1 / len);
  }

  dot(other: Vector2D): number {
    return this.x * other.x + this.y * other.y;
  }

  distanceTo(other: Vector2D): number {
    return this.sub(other).length();
  }

  lerp(other: Vector2D, t: number): Vector2D {
    return new Vector2D(
      this.x + (other.x - this.x) * t,
      this.y + (other.y - this.y) * t
    );
  }

  clone(): Vector2D {
    return new Vector2D(this.x, this.y);
  }

  /** Random unit vector */
  static randomUnit(): Vector2D {
    const angle = Math.random() * 2 * Math.PI;
    return new Vector2D(Math.cos(angle), Math.sin(angle));
  }

  /** Zero vector */
  static zero(): Vector2D {
    return new Vector2D(0, 0);
  }
}
