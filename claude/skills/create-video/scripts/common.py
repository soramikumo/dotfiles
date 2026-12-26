# どのスクリプトも、最初の引数が作業フォルダ
import sys,os
if len(sys.argv)<2 or not os.path.isfile(os.path.join(sys.argv[1],'script.py')): sys.exit(f'使い方: {os.path.basename(sys.argv[0])} <作業フォルダ> …')
os.chdir(sys.argv[1]); sys.path.insert(0,os.getcwd()); sys.dont_write_bytecode=True
KIT=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'kit')
