use std::cmp::Ordering;

struct Node<V> {
    left: BST<V>,
    key: String,
    val: V,
    right: BST<V>
}
enum BST<V> {
    Leaf,
    Node(Box<Node<V>>)
}
use BST::*;

impl<V> BST<V>{
    fn new() -> Self {
        return Leaf
    }

    fn find_copy_rec(&self, k: &String) -> Option<V> 
    where 
        V: Copy, 
    {
        match self {
            Leaf => None,
            Node(b) => match k.cmp(&b.key) {
                    Ordering::Less => b.left.find_copy_rec(k),
                    Ordering::Equal => Some(b.val),
                    Ordering::Greater => b.right.find_copy_rec(k),
                },
            }
    }

    fn find_rec<'a, 'b> (&'a self, k: &'b String) -> Option<&'a V> {
        match self {
            Leaf => None,
            Node(b) => match k.cmp(&b.key) {
                    Ordering::Less => b.left.find_rec(k),
                    Ordering::Equal => Some(&b.val),
                    Ordering::Greater => b.right.find_rec(k),
                },
            }
    }

    fn insert(&mut self, k: String, v: V) -> Option<V> {
        match self {
            Leaf => {
                *self = Node(Box::new(Node {
                left: Leaf,
                key: k,
                val: v,
                right: Leaf,
            }));
            None
        }
        Node(b) => match k.cmp(&b.key) {
                Ordering::Less => b.left.insert(k,v),
                Ordering::Equal => Some(std::mem::replace(&mut b.val, v)),
                Ordering::Greater => b.right.insert(k,v),
            },
        }
    }
}



fn main() {
    println!("Hello, world!");
}
