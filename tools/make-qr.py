#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
生成站点二维码（矢量 SVG），供打印档案册使用。
用法：python tools/make-qr.py <url> <输出路径>
依赖：pip install segno   （只在重新生成时需要，站点运行时不需要）
"""
import sys, os

def main():
    if len(sys.argv) < 3:
        print("usage: python tools/make-qr.py <url> <out.svg>")
        return 1
    url, out = sys.argv[1], sys.argv[2]
    import segno
    qr = segno.make(url, error='m')
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    qr.save(out, kind='svg', scale=10, border=4, dark='#1A2420', light='#ffffff')
    print("wrote", out)
    return 0

if __name__ == '__main__':
    sys.exit(main())
