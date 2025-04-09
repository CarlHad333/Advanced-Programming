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

    /*
    Question 2:
        Erreur obtenu : "move occurs because `b.val` has type `V`, which does not implement the `Copy` trait"
        On a besoin du trait Copy pour que la méthode puisse dupliquer une valeur stockée sans transfert de propriété.
        Supprimer cette contrainte provoque une erreur car Rust protège l’accès aux données empruntées de manière sécurisée.
    */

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

/*
    Question 4 :
        Cette méthode utilise deux durées de vie distinctes :
        'a correspond à la durée de vie de l'arbre entier (ou de la structure globale). 
            Toute valeur renvoyée par la méthode doit rester valide tant que l'arbre existe,
            car elle est dérivée de celui-ci.
        'b correspond à la durée de vie d'un emprunt plus court, souvent lié à un noeud ou une référence temporaire.
            On l’utilise pour éviter de bloquer un emprunt mutable sur toute la structure via `self`.

        Il y a deux lifetimes car on distingue l’emprunt long sur la structure principale ('a)
        de l’emprunt court sur un sous-composant ('b). Cela permet d’éviter des conflits d’emprunt 
        tout en respectant la logique d’accès sécurisée de Rust.
*/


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
    let mut tree = BST::new();

    // Insertion de plusieurs clés avec valeurs
    tree.insert("alpha".to_string(), 1);
    tree.insert("beta".to_string(), 2);
    tree.insert("gamma".to_string(), 3);

    // Insertion avec une clé existante (doit remplacer l'ancienne valeur)
    let replaced = tree.insert("beta".to_string(), 42);
    println!("Ancienne valeur remplacée pour 'beta' : {:?}", replaced);

    // Test de find_copy_rec (valeurs copiables)
    let v = tree.find_copy_rec(&"gamma".to_string());
    println!("Valeur pour 'gamma' : {:?}", v);

    // Test de find_rec (référence à la valeur)
    if let Some(val_ref) = tree.find_rec(&"alpha".to_string()) {
        println!("Référence trouvée pour 'alpha' : {}", val_ref);
    } else {
        println!("Clé 'alpha' non trouvée");
    }
}

