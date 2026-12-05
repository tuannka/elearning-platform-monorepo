#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { BillingAlarmStack } from '../lib/billing-alarm-stack';
import { NetworkStack } from '../lib/network-stack';

const app = new cdk.App();
const stageName = (app.node.tryGetContext('env') ?? 'staging') as 'staging' | 'production';
const region = process.env.CDK_DEFAULT_REGION ?? 'ap-southeast-1';
const account = process.env.CDK_DEFAULT_ACCOUNT;

new NetworkStack(app, `ElearningNetwork-${stageName}`, {
  stageName,
  env: { account, region },
});

// AWS Billing Metrics live in us-east-1
if (stageName === 'staging') {
  new BillingAlarmStack(app, 'ElearningBillingAlarm', {
    monthlyThresholdUsd: 50,
    env: { account, region: 'us-east-1' },
  });
}
