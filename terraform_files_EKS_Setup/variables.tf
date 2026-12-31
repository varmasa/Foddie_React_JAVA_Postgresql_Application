variable "kubernetes_version" {
  type        = string
  default     = "1.37"
  description = "EKS Kubernetes version"
}

variable "vpc_cidr" {
  type        = string
  default     = "10.0.0.0/16"
  description = "VPC CIDR range"
}

variable "aws_region" {
  type        = string
  default     = "ap-south-2"
  description = "AWS deployment region"
}

variable "admin_cidr" {
  type        = string
  description = "Your trusted public IP in CIDR format, e.g. 203.0.113.10/32"
}
