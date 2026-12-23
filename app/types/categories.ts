export interface Categories {
  label: string
  percentage: number
  color: string
  value: number
}

/** 图表数据集项 */
export interface ChartDatum {
  name: string
  value: number
  color?: string
}
