import React from 'react';
import { Check, Clock, PackageCheck, Truck, Home, XCircle } from 'lucide-react';

export default function OrderTimeline({ status }) {
  if (status === 'CANCELLED') {
    return (
      <div className="alert alert-danger" style={{ justifyContent: 'center', fontWeight: 600 }}>
        <XCircle size={20} /> This order was cancelled and reserved inventory was restored to stock.
      </div>
    );
  }

  const steps = [
    { key: 'PLACED', label: 'Placed', icon: Clock },
    { key: 'CONFIRMED', label: 'Confirmed', icon: Check },
    { key: 'PROCESSING', label: 'Processing', icon: PackageCheck },
    { key: 'SHIPPED', label: 'Shipped', icon: Truck },
    { key: 'DELIVERED', label: 'Delivered', icon: Home },
  ];

  const statusHierarchy = ['PLACED', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];
  const currentIndex = statusHierarchy.indexOf(status);

  return (
    <div className="stepper">
      {steps.map((step, idx) => {
        const IconComponent = step.icon;
        const isCompleted = idx < currentIndex;
        const isActive = idx === currentIndex;

        return (
          <div
            key={step.key}
            className={`step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
          >
            <div className="step-circle">
              {isCompleted ? <Check size={18} /> : <IconComponent size={18} />}
            </div>
            <span className="step-label">{step.label}</span>
          </div>
        );
      })}
    </div>
  );
}
