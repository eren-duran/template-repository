export interface MongoConfig {
  ip: string;
  user: string;
  password: string;
  db: string;
}

export interface AppConfig {
  nodeEnv: string;
  port: number;
}

export function configuration(): { app: AppConfig; mongo: MongoConfig } {
  const rawEnv = process.env.NODE_ENV || 'dev';
  const nodeEnv =
    rawEnv === 'development' || rawEnv === 'test' ? 'dev' : rawEnv;

  return {
    app: {
      nodeEnv,
      port: Number(process.env.NODE_PORT || process.env.PORT || 3000),
    },
    mongo: {
      ip: process.env.Mongo_Ip ?? '',
      user: process.env.Mongo_User ?? '',
      password: process.env.Mongo_Password ?? '',
      db: process.env.Mongo_Db ?? '',
    },
  };
}
