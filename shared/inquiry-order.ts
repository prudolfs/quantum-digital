type OrderedInquiry = { _creationTime: number; boardPosition?: number }

export function inquiryPosition(inquiry: OrderedInquiry) {
  return inquiry.boardPosition ?? -inquiry._creationTime
}

export function positionBetween(left?: OrderedInquiry, right?: OrderedInquiry) {
  if (!left) return right ? inquiryPosition(right) - 1024 : 0
  if (!right) return inquiryPosition(left) + 1024
  return (inquiryPosition(left) + inquiryPosition(right)) / 2
}
