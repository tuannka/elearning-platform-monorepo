import * as cdk from 'aws-cdk-lib';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as sns from 'aws-cdk-lib/aws-sns';
import { Construct } from 'constructs';

export interface BillingAlarmStackProps extends cdk.StackProps {
  monthlyThresholdUsd: number;
}

/**
 * Deploy in us-east-1 where AWS Billing Metrics are published.
 */
export class BillingAlarmStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: BillingAlarmStackProps) {
    super(scope, id, props);

    const alertTopic = new sns.Topic(this, 'BillingAlertTopic', {
      displayName: 'E-Learning AWS Billing Alerts',
    });

    const billingMetric = new cloudwatch.Metric({
      namespace: 'AWS/Billing',
      metricName: 'EstimatedCharges',
      dimensionsMap: { Currency: 'USD' },
      statistic: 'Maximum',
      period: cdk.Duration.hours(6),
    });

    const alarm = new cloudwatch.Alarm(this, 'MonthlyBudgetAlarm', {
      metric: billingMetric,
      threshold: props.monthlyThresholdUsd,
      evaluationPeriods: 1,
      alarmDescription: `Estimated AWS charges exceeded $${props.monthlyThresholdUsd} USD`,
    });

    alarm.addAlarmAction({
      bind: () => ({ alarmActionArn: alertTopic.topicArn }),
    });
  }
}
