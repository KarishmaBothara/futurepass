import { DynamoDB } from 'aws-sdk';
import * as E from 'fp-ts/Either';
import Redis from 'ioredis';
import { FVSub, FVUserData, UserDB } from './types';

export class RedisFVUserStorage implements UserDB {
  private readonly redisClient: Redis;
  constructor(redisClient: Redis) {
    this.redisClient = redisClient;
  }
  private key(sub: FVSub) {
    return `USER:${FVSub.encode(sub).toLowerCase()}`;
  }
  public async updateUserData(sub: FVSub, user: FVUserData): Promise<void> {
    await this.redisClient.set(
      this.key(user.sub),
      JSON.stringify(FVUserData.encode(user))
    );
  }
  public async findUserDataBySub(sub: FVSub): Promise<FVUserData | null> {
    const user = (await this.redisClient.get(this.key(sub))) ?? null;
    if (user == null) {
      return null;
    }
    const userR = FVUserData.decode(JSON.parse(user));
    if (E.isRight(userR)) {
      return userR.right;
    }
    return null;
  }

  public async removeUserDataBySub(sub: FVSub): Promise<void> {
    await this.redisClient.del(this.key(sub));
  }
}

export class DynamodbFVUserStorage implements UserDB {
  private readonly futureverseUserTableName = 'futureverse-user';
  private readonly dynamodbClient: DynamoDB.DocumentClient;
  constructor(dynamodbClient: DynamoDB.DocumentClient) {
    this.dynamodbClient = dynamodbClient;
  }
  private key(sub: FVSub) {
    return `USER:${FVSub.encode(sub).toLowerCase()}`;
  }
  public async updateUserData(sub: FVSub, user: FVUserData): Promise<void> {
    await this.dynamodbClient
      .put({
        TableName: this.futureverseUserTableName,
        Item: {
          id: this.key(sub),
          ...user,
        },
      })
      .promise();
  }
  public async findUserDataBySub(sub: FVSub): Promise<FVUserData | null> {
    const user = await this.dynamodbClient
      .get({
        TableName: this.futureverseUserTableName,
        Key: {
          id: this.key(sub),
        },
      })
      .promise();

    if (!user.Item) {
      return null;
    }
    const userR = FVUserData.decode(user.Item);
    if (E.isRight(userR)) {
      return userR.right;
    }

    return null;
  }
  public async removeUserDataBySub(sub: FVSub): Promise<void> {
    await this.dynamodbClient
      .delete({
        TableName: this.futureverseUserTableName,
        Key: {
          id: this.key(sub),
        },
      })
      .promise();
  }
}

export class MemoryFVUserStorage implements UserDB {
  private _users: Record<string, FVUserData> = {};

  // eslint-disable-next-line @typescript-eslint/require-await -- async func make it compitalbe with the interface.
  public async updateUserData(sub: FVSub, user: FVUserData): Promise<void> {
    this._users[FVSub.encode(sub)] = user;
  }
  // eslint-disable-next-line @typescript-eslint/require-await -- async func make it compitalbe with the interface.
  public async findUserDataBySub(sub: FVSub): Promise<FVUserData | null> {
    return this._users[FVSub.encode(sub)];
  }

  // eslint-disable-next-line @typescript-eslint/require-await -- async func make it compitalbe with the interface.
  public async removeUserDataBySub(sub: FVSub): Promise<void> {
    // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- it is safe to delete since we know FVSub.encode(sub) is the key of this._users
    delete this._users[FVSub.encode(sub)];
  }
}
